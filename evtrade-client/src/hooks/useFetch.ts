import { useEffect, useRef, useState, useCallback } from 'react';
import { get as apiGet } from '../utils/api';

export default function useFetch<T = unknown>(path: string | null, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(!!path);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);

  const fetcher = useCallback(() => {
    if (!path) return Promise.resolve(null);
    setLoading(true);
    setError(null);
    return apiGet<T>(path)
      .then((d) => {
        if (!mounted.current) return null;
        setData(d);
        return d;
      })
      .catch((err) => {
        if (!mounted.current) return null;
        setError(String(err?.message || err));
        return null;
      })
      .finally(() => {
        if (!mounted.current) return;
        setLoading(false);
      });
  }, [path, ...deps]);

  useEffect(() => {
    mounted.current = true;
    fetcher();
    return () => {
      mounted.current = false;
    };
  }, [fetcher]);

  return { data, loading, error, refetch: fetcher } as const;
}
