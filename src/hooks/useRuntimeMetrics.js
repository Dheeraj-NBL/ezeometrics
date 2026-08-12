import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Tab-Aware Polling Hook for Runtime Monitoring endpoints (/runtime, /health/runtime)
 * Extracts snapshot from response (unwrapping response.data if present).
 * Pauses network calls when document.hidden is true.
 *
 * @param {string|null} targetUrl — URL to poll
 * @param {number} pollIntervalMs — Polling frequency in ms (default 5000ms)
 * @param {object} mockFallbackData — Fallback snapshot data if fetch fails
 */
export function useRuntimeMetrics(targetUrl, pollIntervalMs = 5000, mockFallbackData = null) {
  const [data, setData] = useState(mockFallbackData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLive, setIsLive] = useState(false);

  const abortRef = useRef(null);

  const fetchSnapshot = useCallback(async () => {
    // Skip fetch if browser tab is hidden to save CPU/network
    if (document.hidden || !targetUrl) return;

    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    try {
      const res = await fetch(targetUrl, { signal: abortRef.current.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to fetch runtime metrics`);
      const json = await res.json();

      // Extract real snapshot (unwrap json.data if API returns { success: true, data: { ... } })
      const snapshot = json?.data || json;

      setData(snapshot);
      setError(null);
      setIsLive(true);
      setLoading(false);
      return snapshot;
    } catch (err) {
      if (err.name === 'AbortError') return;

      // If mock fallback provided and fetch fails, fall back gracefully
      if (mockFallbackData) {
        setData(mockFallbackData);
        setIsLive(false);
        setError(`Using simulated data (${err.message})`);
      } else {
        setError(err.message || 'Network error');
      }
      setLoading(false);
    }
  }, [targetUrl, mockFallbackData]);

  useEffect(() => {
    setLoading(true);
    fetchSnapshot();

    const interval = setInterval(fetchSnapshot, pollIntervalMs);

    // Also handle visibilitychange event immediately
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchSnapshot();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      abortRef.current?.abort();
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [fetchSnapshot, pollIntervalMs]);

  return { data, loading, error, isLive, refetch: fetchSnapshot };
}
