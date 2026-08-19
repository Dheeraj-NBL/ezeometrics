import { useEffect, useRef } from 'react';
import { useRefresh } from '../context/RefreshContext';

/**
 * Hook to automatically call a refresh callback based on the global refresh settings
 * @param {Function} callback - Function to call on each refresh
 * @param {Array} dependencies - Dependencies that should trigger a reset of the interval
 */
export function useAutoRefresh(callback, dependencies = []) {
  const { refreshInterval, isLiveMode } = useRefresh();
  const intervalRef = useRef(null);
  const callbackRef = useRef(callback);

  // Keep callback ref up to date
  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    // Clear any existing interval
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Only set up interval if live mode is on and interval > 0
    if (isLiveMode && refreshInterval > 0) {
      intervalRef.current = setInterval(() => {
        callbackRef.current();
      }, refreshInterval);
    }

    // Cleanup on unmount or when settings change
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [refreshInterval, isLiveMode, ...dependencies]);
}
