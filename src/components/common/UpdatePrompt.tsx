import { RefreshCw, WifiOff, X } from 'lucide-react';
import { useEffect } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

/** Shows a small banner when a new app version is ready, and once when offline use is ready. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      // Check for a new version every hour while the app is open.
      if (!reg) return;
      const check = () => reg.update().catch(() => undefined);
      setInterval(check, 30 * 60 * 1000);
      // Also check whenever the app comes back to the foreground.
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
    }
  });
  // The offline-ready note is informational: hide it after a few seconds.
  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    const t = setTimeout(() => setOfflineReady(false), 5000);
    return () => clearTimeout(t);
  }, [offlineReady, needRefresh, setOfflineReady]);
  if (!needRefresh && !offlineReady) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md lg:bottom-6">
      <div className="flex items-center gap-3 rounded-2xl bg-navy-2 px-4 py-3 text-white shadow-lg">
        {needRefresh ? <RefreshCw size={18} className="text-teal" aria-hidden /> : <WifiOff size={18} className="text-teal" aria-hidden />}
        <p className="flex-1 text-[14px]">{needRefresh ? 'A new version of ArthroVault is available.' : 'ArthroVault is ready to work offline.'}</p>
        {needRefresh && (
          <button className="rounded-lg bg-teal px-3 py-1.5 text-[13px] font-semibold text-navy-2" onClick={() => updateServiceWorker(true)}>
            Update
          </button>
        )}
        <button
          aria-label="Dismiss"
          className="rounded-full p-1 hover:bg-white/10"
          onClick={() => {
            setNeedRefresh(false);
            setOfflineReady(false);
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
