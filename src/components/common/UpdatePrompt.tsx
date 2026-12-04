import { RefreshCw, WifiOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';

const GUARD = 'av-update-tried';

/** Asks the server which build is live; if it differs from this one, fetch the new service worker and reload. */
async function checkLiveBuild(reg: ServiceWorkerRegistration | undefined, onUpdating: () => void) {
  if (!navigator.onLine) return;
  let live: string | undefined;
  try {
    const r = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
    if (!r.ok) return;
    live = (await r.json()).id;
  } catch {
    return;
  }
  if (!live || live === __BUILD_ID__) {
    try { sessionStorage.removeItem(GUARD); } catch { /* ignore */ }
    return;
  }
  // Try once per live build, so a slow CDN can never cause a reload loop.
  try {
    if (sessionStorage.getItem(GUARD) === live) return;
    sessionStorage.setItem(GUARD, live);
  } catch { /* ignore */ }
  onUpdating();
  const reload = () => window.location.reload();
  navigator.serviceWorker?.addEventListener('controllerchange', reload, { once: true });
  try {
    await reg?.update();
    reg?.waiting?.postMessage({ type: 'SKIP_WAITING' });
  } catch { /* ignore */ }
  // If the new worker takes over quietly (or there is none), reload anyway.
  setTimeout(reload, 4000);
}

/** Keeps the installed app on the latest version and tells the user when it is updating. */
export function UpdatePrompt() {
  const [updating, setUpdating] = useState(false);
  const [toldBefore] = useState(() => {
    try { return !!localStorage.getItem('av-offline-told'); } catch { return false; }
  });
  const {
    needRefresh: [needRefresh, setNeedRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, reg) {
      const check = () => {
        reg?.update().catch(() => undefined);
        void checkLiveBuild(reg, () => setUpdating(true));
      };
      check();
      setInterval(check, 10 * 60 * 1000);
      // Check every time the app comes back to the foreground (iPhone keeps home-screen apps alive in memory).
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && check());
      window.addEventListener('pageshow', check);
    }
  });
  // The offline-ready note is informational: hide it after a few seconds.
  useEffect(() => {
    if (!offlineReady || needRefresh) return;
    // Say it once per device, not on every launch.
    try { localStorage.setItem('av-offline-told', '1'); } catch { /* ignore */ }
    const t = setTimeout(() => setOfflineReady(false), 3000);
    return () => clearTimeout(t);
  }, [offlineReady, needRefresh, setOfflineReady]);
  if (!updating && !needRefresh && (!offlineReady || toldBefore)) return null;
  return (
    <div role="status" className="fixed inset-x-3 bottom-[calc(80px+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md lg:bottom-6">
      <div className="flex items-center gap-3 rounded-2xl bg-navy-2 px-4 py-3 text-white shadow-lg">
        {updating || needRefresh ? <RefreshCw size={18} className={`text-teal ${updating ? 'animate-spin' : ''}`} aria-hidden /> : <WifiOff size={18} className="text-teal" aria-hidden />}
        <p className="flex-1 text-[14px]">{updating ? 'Updating to the latest version…' : needRefresh ? 'A new version of ArthroVault is available.' : 'ArthroVault is ready to work offline.'}</p>
        {needRefresh && !updating && (
          <button className="rounded-lg bg-teal px-3 py-1.5 text-[13px] font-semibold text-navy-2" onClick={() => updateServiceWorker(true)}>
            Update
          </button>
        )}
        {!updating && (
          <button aria-label="Dismiss" className="rounded-full p-1 hover:bg-white/10" onClick={() => { setNeedRefresh(false); setOfflineReady(false); }}>
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
}
