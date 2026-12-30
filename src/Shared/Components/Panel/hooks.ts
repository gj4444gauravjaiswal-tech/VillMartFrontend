import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/Core/Utils/error.util';

/** Loads data when `deps` change and ignores answers that arrive out of order. */
export function useLoad<T>(loader: () => Promise<T>, initial: T, deps: unknown[] = []) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loaderRef = useRef(loader);
  const requestRef = useRef(0);

  useEffect(() => {
    loaderRef.current = loader;
  });

  const reload = useCallback(async () => {
    const id = ++requestRef.current;
    setLoading(true);
    setError('');
    try {
      const result = await loaderRef.current();
      if (id === requestRef.current) setData(result);
    } catch (err) {
      if (id === requestRef.current) setError(getErrorMessage(err));
    } finally {
      if (id === requestRef.current) setLoading(false);
    }
  }, []);

  const key = JSON.stringify(deps);
  useEffect(() => {
    const id = window.setTimeout(() => {
      void reload();
    }, 0);
    return () => window.clearTimeout(id);
  }, [key, reload]);

  return { data, loading, error, reload };
}

export function useDebounced<T>(value: T, delay = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delay);
    return () => window.clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
