import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * SSE Live tail hook.
 * Connects to /logs/tail SSE endpoint and streams lines.
 */
export function useLiveTail(url, { maxLines = 500 } = {}) {
  const [lines, setLines] = useState([]);
  const [connected, setConnected] = useState(false);
  const [paused, setPaused] = useState(false);
  const esRef = useRef(null);
  const pausedRef = useRef(false);
  const bufferRef = useRef([]);

  pausedRef.current = paused;

  const connect = useCallback(() => {
    if (esRef.current) {
      esRef.current.close();
    }
    if (!url) return;

    const es = new EventSource(url);
    esRef.current = es;

    es.onopen = () => setConnected(true);
    es.onerror = () => setConnected(false);

    es.onmessage = (event) => {
      if (pausedRef.current) return;
      try {
        const parsed = JSON.parse(event.data);
        setLines(prev => {
          const next = [...prev, { ...parsed, _id: Date.now() + Math.random() }];
          return next.slice(-maxLines);
        });
      } catch {
        // plain text line
        setLines(prev => {
          const next = [...prev, { message: event.data, _id: Date.now() + Math.random() }];
          return next.slice(-maxLines);
        });
      }
    };
  }, [url, maxLines]);

  const disconnect = useCallback(() => {
    esRef.current?.close();
    setConnected(false);
  }, []);

  const clear = useCallback(() => setLines([]), []);

  useEffect(() => {
    connect();
    return () => esRef.current?.close();
  }, [connect]);

  return { lines, connected, paused, setPaused, clear, connect, disconnect };
}
