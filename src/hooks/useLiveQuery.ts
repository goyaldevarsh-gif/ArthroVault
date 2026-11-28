import { liveQuery } from 'dexie';
import { useEffect, useState } from 'react';

/** Minimal live-query hook: re-renders whenever the queried IndexedDB data changes. */
export function useLiveQuery<T>(query: () => Promise<T>, deps: unknown[], initial: T): { data: T; loading: boolean; error?: Error } {
  const [state, setState] = useState<{ data: T; loading: boolean; error?: Error }>({ data: initial, loading: true });
  useEffect(() => {
    const sub = liveQuery(query).subscribe({
      next: (data) => setState({ data, loading: false }),
      error: (error: Error) => setState((s) => ({ ...s, loading: false, error }))
    });
    return () => sub.unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}
