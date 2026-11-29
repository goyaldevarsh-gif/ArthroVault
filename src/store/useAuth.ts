import { useEffect, useState } from 'react';
import { getBackend, isBackendConfigured, type BackendUser } from '../lib/backend';

/** Signed-in user (null when signed out or when no Firebase keys are configured). */
export function useAuth() {
  const [user, setUser] = useState<BackendUser | null>(null);
  const [loading, setLoading] = useState(isBackendConfigured);
  useEffect(() => {
    if (!isBackendConfigured) return;
    let off: (() => void) | undefined;
    getBackend().then((b) => {
      if (!b) return setLoading(false);
      off = b.onUser((u) => {
        setUser(u);
        setLoading(false);
      });
    });
    return () => off?.();
  }, []);
  return { user, loading, configured: isBackendConfigured };
}
