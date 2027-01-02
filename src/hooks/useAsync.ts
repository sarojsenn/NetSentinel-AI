import { useCallback, useEffect, useState } from 'react';

export interface AsyncState<T> {
  data: T | undefined;
  error: string | undefined;
  loading: boolean;
  reload: () => void;
}

/**
 * Loads data and reloads it whenever `key` changes. A null key loads nothing.
 * Responses that arrive after the key has changed are discarded.
 */
export function useAsync<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>): AsyncState<T> {
  const [attempt, setAttempt] = useState(0);
  const token = key === null ? null : `${attempt}:${key}`;
  const [settled, setSettled] = useState<{ token: string; data?: T; error?: string }>();

  useEffect(() => {
    if (token === null) return;
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => !controller.signal.aborted && setSettled({ token, data }),
      (error: unknown) =>
        !controller.signal.aborted && setSettled({ token, error: errorMessage(error) }),
    );
    return () => controller.abort();
    // `load` is expected to depend on nothing but `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const current = settled?.token === token ? settled : undefined;
  return {
    data: current?.data,
    error: current?.error,
    loading: token !== null && !current,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  };
}

export const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Something went wrong. Try again.';
