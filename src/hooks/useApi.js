import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Generic fetch hook.
 * @param {string|null} url — if null/empty, won't fetch
 * @param {object} options
 */
export function useApi(url, { immediate = true, defaultData = null } = {}) {
  const [data, setData] = useState(defaultData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortRef = useRef(null);

  const execute = useCallback(async (overrideUrl) => {
    const target = overrideUrl || url;
    if (!target) return;

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const res = await fetch(target, { signal: abortRef.current.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      const json = await res.json();
      setData(json);
      return json;
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [url]);

  useEffect(() => {
    if (immediate && url) execute();
    return () => abortRef.current?.abort();
  }, [url, immediate]);

  return { data, loading, error, execute, setData };
}
