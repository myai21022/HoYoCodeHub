import { useCallback, useEffect, useRef, useState } from 'react';

export interface DatasetHookOptions {
  deferIdle?: boolean;
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, options?: { timeout?: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

export function useJsonDataset<TRaw, TData>(
  relativePath: string,
  transform: (raw: TRaw) => TData,
  options?: DatasetHookOptions
) {
  const deferIdle = options?.deferIdle ?? false;
  const [data, setData] = useState<TData | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const transformRef = useRef(transform);
  const hasRequestedRef = useRef(false);
  const abortControllerRef = useRef<AbortController | null>(null);
  const cancelIdleRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    transformRef.current = transform;
  }, [transform]);

  const cancelScheduledIdle = useCallback(() => {
    if (cancelIdleRef.current) {
      cancelIdleRef.current();
      cancelIdleRef.current = null;
    }
  }, []);

  const runRequest = useCallback((): Promise<void> => {
    cancelScheduledIdle();
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;
    hasRequestedRef.current = true;

    const url = `${import.meta.env.BASE_URL}${relativePath}`;
    return fetch(url, { cache: 'no-cache', signal: controller.signal })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json() as Promise<TRaw>;
      })
      .then((raw) => {
        if (controller.signal.aborted || abortControllerRef.current !== controller) {
          return;
        }
        const nextData = transformRef.current(raw);
        setNowMs(Date.now());
        setData(nextData);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || abortControllerRef.current !== controller) {
          return;
        }
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        setError(err instanceof Error ? err.message : `Failed to load ${relativePath}`);
        setLoading(false);
      });
  }, [cancelScheduledIdle, relativePath]);

  useEffect(() => {
    return () => {
      cancelScheduledIdle();
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      hasRequestedRef.current = false;
    };
  }, [cancelScheduledIdle, relativePath]);

  useEffect(() => {
    if (hasRequestedRef.current) {
      return;
    }

    if (!deferIdle) {
      void runRequest();
      return;
    }

    if (cancelIdleRef.current) {
      return;
    }

    const run = () => {
      cancelIdleRef.current = null;
      if (!hasRequestedRef.current) {
        void runRequest();
      }
    };

    if (typeof window !== 'undefined') {
      const win = window as IdleWindow;
      if (typeof win.requestIdleCallback === 'function') {
        const idleId = win.requestIdleCallback(run, { timeout: 1500 });
        cancelIdleRef.current = () => {
          win.cancelIdleCallback?.(idleId);
        };
      } else {
        const timerId = window.setTimeout(run, 150);
        cancelIdleRef.current = () => {
          window.clearTimeout(timerId);
        };
      }
    } else {
      void runRequest();
    }
  }, [deferIdle, runRequest]);

  const reload = useCallback((): Promise<void> => {
    setLoading(true);
    setError(null);
    return runRequest();
  }, [runRequest]);

  return {
    data,
    nowMs,
    loading,
    error,
    reload,
  };
}
